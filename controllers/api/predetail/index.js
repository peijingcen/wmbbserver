'use strict';

var userModel = require('../../../models/user.js');
var predetailModel = require('../../../models/predetail.js');
var weixin = require('../../../models/weixin.js');

var SendtoWeChat = function(wxtoken,Id,compAlia,currprice,EffectiveDate) {
	var resObj;
	console.log('SendtoWeChat');
	var params = {};

	params = {
		"touser": wxtoken,
		"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
		"url": "",
		"topcolor": "#FF0000",
		"data": {
			"keyword1": {
				"value": "[卡券]代金券尚未使用",
				"color": "#173177"
			},
			"keyword2": {
				"value": compAlia+"["+currprice+"]",
				"color": "#173177"
			},
			"keyword3": {
				"value": moment(EffectiveDate).format('YYYY-MM-DD HH:mm')+"(有效期)",
				"color": "#173177"
			},
		}
	};


	weixin.SendtoWeChat(params,function(err, resp, body) {
		if(!err && body) {
			resObj = JSON.parse(body);
			console.log(resObj);
		}
	})
};


module.exports = function(router) {
	//列表
	router.get('/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			console.log('IsEffe='+req.query.IsEffe);
			if (result) {
				predetailModel.getpreCount(req.query.BatchNo, req.query.comp, req.query.Cuser,
					req.query.Stat, req.query.IsEffe,
					function(err, resultCount) {
						if (!err) {
							predetailModel.getpres(req.query.BatchNo, req.query.comp, req.query.Cuser,
								req.query.Stat, req.query.IsEffe, req.query.rowCount, req.query.pageIndex,
								function(err, result) {
									res.end('{"err":false,"errMsg":"","totalRows":' +
										resultCount[0].totalRows +
										',"rowCount":' + result.length +
										',"rows":' + JSON.stringify(result) + '}');
								});
						} else {
							res.end('{"err":true,"errMsg":"操作异常。"}');
						}
					});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//详情
	router.get('/:predetail/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) {
				predetailModel.getpre(req.params.predetail, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","predetail":' + JSON
							.stringify(result[0]) + '}');
					} else {
						res.end('{"err":true,"errMsg":"优惠券不存在。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/Expiry/List/', function(req, res) {
		predetailModel.getexpiryreminder(function(err, result) {
			console.log('length='+result.length);
			if (result.length) {
				for (var i=0;i<result.length;i++) {
					console.log('Cwxtoken='+result[i].Cwxtoken);
					console.log('predetail='+result[i].predetail);
					console.log('compAlia='+result[i].compAlia);
					console.log('EffectiveDate='+result[i].EffectiveDate);
					if (result[i].Cwxtoken!=''&&((result[i].NDay==1&&result[i].expiryDay>60&&result[i].expiryDay<180)||(result[i].NDay==15&&result[i].expiryDay<=60)) ) {
						SendtoWeChat(result[i].Cwxtoken,result[i].predetail,result[i].compAlia,result[i].currprice,result[i].EffectiveDate);
					}
				}
				res.end('{"err":false,"errMsg":"","predetail":' + JSON.stringify(result) + '}');
			} else {
				res.end('{"err":true,"errMsg":""}');
			}
		});
	});

	//修改状态,转送
	router.put('/:predetail/', function(req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result, msg) {
			if (result) {
				if (req.body.stat) {
					predetailModel.chgStat(req.params.predetail, req.body.stat, 
						function(err, resChg) {
							if (!err) {
								res.end('{"err":false,"errMsg":"","predetail":' + req.params.predetail + '}');
							} else {
								res.end('{"err":true,"errMsg":"' + '提交失败' + '"}');
							}
						})
				}
				if (req.body.Quser) {
					predetailModel.getq(req.params.predetail, req.body.Quser, function(err,
					resChg) {
						if (!err) {
							res.end('{"err":false,"errMsg":"","predetail":' + req
								.params.predetail + '}');
						} else {
							res.end('{"err":true,"errMsg":"' + resChg + '"}');
						}
					})
				}
				if (req.body.Cuser) {
					predetailModel.chgCuser(req.params.predetail, req.body.Cuser, function(err) {
						if (!err) {
							res.end('{"err":false,"errMsg":"","predetail":' + req
								.params.predetail + '}');
						} else {
							res.end('{"err":true,"errMsg":"' + '转送失败' + '"}');
						}
					})
				}
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

};