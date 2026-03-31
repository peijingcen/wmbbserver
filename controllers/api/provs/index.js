'use strict';

var userModel = require('../../../models/user.js');
var provModel = require('../../../models/prov.js');
var weixin = require('../../../models/weixin.js');

var SendInq = function(wxtoken) {
	var resObj;
	console.log('SendInq');
	var params = {
		"touser": wxtoken,
		"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
		"url": "http://www.wumaobang.com/weixin/?page=PlatProvYJ",
		"topcolor": "#FF0000",
		"data": {
			"first": {
				"value": "有咨询信息更新",
				"color": "#173177"
			},
			"keyword1": {
				"value": "",
				"color": "#173177"
			},
			"keyword2": {
				"value": "",
				"color": "#173177"
			},
			"remark": {
				"value": "",
				"color": "#173177"
			}
		}
	};
	weixin.SendtoWeChat(params, function(err, resp, body) {
		if (!err && body) {
			resObj = JSON.parse(body);
			console.log(wxtoken);
			console.log(resObj);

		}
	})
};


var nodemailer = require('nodemailer');
var transporter = nodemailer.createTransport({
	host: 'smtp.mxhichina.com',
	port: 465,
	secure: true,
	auth: {
		user: 'wmbb@wumaobang.com',
		pass: '73-Vk9ff'
	}
});

module.exports = function(router) {
	//列表
	router.get('/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, msg) {
			if (result) {
				if (req.query.lateProv) {
					provModel.getLateProvs(msg.user, function(err, result) {
						res.end('{"err":false,"errMsg":"","rows":' + JSON.stringify(
							result) + '}');
					});
				} else if (req.query.Recipients) {
					provModel.getProvsRecipientsCount(req.query.userName, req.query.user, req.query
						.serv,
						req.query.depaPort, req.query.destPort, req.query.carrsList,
						function(err, resultCount) {
							if (!err) {
								provModel.getProvsRecipients(req.query.rowCount, req.query
									.pageIndex, req.query.userName, req.query.user,
									req.query.serv, req.query.depaPort, req.query.destPort,
									req.query.carrsList,
									function(err, result) {
										//console.log('result='+JSON.stringify(result) );
										res.end('{"err":false,"errMsg":"","totalRows":' +
											resultCount[0].totalRows +
											',"rowCount":' + result.length +
											',"rows":' + JSON.stringify(result) + '}');
									});
							} else {
								res.end('{"err":true,"errMsg":"获取列表失败。"}');
							}
						});
				} else {
					provModel.getProvCount(req.query.userName, req.query.owneruserAcco, req.query
						.userAcco, req.query.mobi, req.query.useProv, req.query.serv,
						req.query.servOpti, req.query.depaPort, req.query.destPort,
						function(err, resultCount) {
							if (!err) {
								provModel.getProvs(req.query.rowCount, req.query.pageIndex, req
									.query.userName, req.query.owneruserAcco, req.query
									.userAcco,
									req.query.mobi, req.query.useProv, req.query.serv, req
									.query.servOpti, req.query.depaport,
									req.query.destport,
									function(err, result) {
										res.end('{"err":false,"errMsg":"","totalRows":' +
											resultCount[0].totalRows +
											',"rowCount":' + result.length +
											',"rows":' + JSON.stringify(result) + '}');
									});
							} else {
								res.end('{"err":true,"errMsg":"获取列表失败。"}');
							}
						});
				}
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//详情
	router.get('/:prov/', function(req, res) {
		userModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result) {
			if (result) {
				provModel.getProv(req.query.userName, req.params.prov, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","prov":' + JSON.stringify(result[
							0]) + '}');
					} else {
						res.end('{"err":true,"errMsg":"该供应商不存在。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//新建
	router.post('/', function(req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				provModel.existsProv(req.body.userName, req.body.serv, req.body.depaport, req.body
					.destport, req.body.depaline, req.body.destline, req.body.cont,
					function(err, result) {
						if (result.length) {
							res.end('{"err":true,"errMsg":"该供应商已存在。"}');
						} else {
							provModel.newProv(req.body.userName, req.body.serv, req.body
								.depaport, req.body.depaline, req.body.destport, req.body
								.destline, req.body.carr, req.body.cont, req.body.labe,
								function(err, resAdd) {
									if (!err) {
										provModel.getProvMail(resAdd.insertId, function(err,
											result) {
											var mailOptions = {
												from: '界航服务平台 <wmbb@wumaobang.com>',
												to: result[0].userAcco,
												subject: '供应商准入通知',
												text: '贵司已被' + result[0]
													.compAlia + '的' + result[0]
													.name + '新增为该公司供应商，归类在' +
													result[0].servName + '-' +
													result[0].portName + '-' +
													result[0].lineName + '-' +
													result[0].carrName +
													'；请关注他们的询盘或者咨询，及时回复。' +
													'如有问题，可联系平台客服， 手机(微信): 13505741577。',
												html: '贵司已被' + result[0]
													.compAlia + '的' + result[0]
													.name + '新增为该公司供应商，归类在' +
													result[0].servName + '-' +
													result[0].portName + '-' +
													result[0].lineName + '-' +
													result[0].carrName +
													'；请关注他们的询盘或者咨询，及时回复。<br>' +
													'如有问题，可联系平台客服， 手机(微信): 13505741577。'
											};
											transporter.sendMail(mailOptions);
										});
										res.end('{"err":false,"errMsg":"","prov":' + resAdd
											.insertId + '}');
									} else {
										res.end('{"err":true,"errMsg":"添加失败。"}');
									}
								});
						}
					});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//修改
	router.put('/:prov/', function(req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				provModel.editProv(req.body.userName, req.params.prov, req.body.labe, req.body.enab,
					function(err, result) {
						if (result.affectedRows) {
							res.end('{"err":false,"errMsg":"","prov":' + req.params.prov + '}');
						} else {
							res.end('{"err":true,"errMsg":"修改失败。"}');
						}
					});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	//删除
	router.delete('/:prov/', function(req, res) {
		userModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				provModel.delProv(req.body.userName, req.params.prov, function(err, result) {
					if (result.affectedRows) {
						res.end('{"err":false,"errMsg":"","prov":' + req.params.prov + '}');
					} else {
						res.end('{"err":true,"errMsg":"删除失败。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/Scan/YJPer24/', function(req, res) {
		provModel.getPlatProvYJper24(req.query.user, function(err, result) {
			if (!err) {
				res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON
					.stringify(result) + '}');
			} else {
				res.end('{"err":true,"errMsg":"获取列表失败。"}');
			}
		});
	});

	router.get('/Scan/Per24/', function(req, res) {
		provModel.getPlatProvper24(req.query.user, function(err, result) {
			if (!err) {
				res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON
					.stringify(result) + '}');
			} else {
				res.end('{"err":true,"errMsg":"获取列表失败。"}');
			}
		});
	});

	router.get('/Scan/UserPer24/', function(req, res) {
		provModel.getNewuserper24(req.query.user, function(err, result) {
			if (!err) {
				res.end('{"err":false,"errMsg":"","rowCount":' + result.length + ',"rows":' + JSON
					.stringify(result) + '}');
			} else {
				res.end('{"err":true,"errMsg":"获取列表失败。"}');
			}
		});
	});

	router.get('/Scan/Time/', function(req, res) {
		provModel.gettime(function(err, result) {
			console.log('result=' + JSON.stringify(result));
			console.log('platProvYJ=' + result[0].platProvYJ);
			// 
			if (result[0].platProvYJ > 0 && ((result[0].daytime > 0 && result[0].daytime <= 3))) {
				weixin.getAllOpenid(function(err, userresult) {
					userresult.forEach(function(u) {
						console.log('u=' + u.wxtoken);
						//SendInq(result[0].platProvYJ,u.wxtoken);
						if (u.wxtoken == 'otCoBt2d70j7nu_ry3Zs7Q-Doroo' || u
							.wxtoken == 'otCoBt4azTGwIvuHISdIGDUtWj0Y' || u
							.wxtoken == 'otCoBt2aY9A_Bq_ZNQTF-DsVxe_M') {
							SendInq(result[0].platProvYJ, u.wxtoken);
						}
					});
				});

				res.end('{"err":false,"errMsg":""}');
			} else {
				res.end('{"err":true,"errMsg":"1"}');
			}
		});
	});

};