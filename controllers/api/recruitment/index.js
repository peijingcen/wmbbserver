'use strict';

var request = require('request');
var wmbbuserModel = require('../../../models/wmbbusers.js');
var recruitmentModel = require('../../../models/recruitment.js');
var chatModel = require('../../../models/chat.js');
var weixin = require('../../../models/weixin.js');

var SendCreat = function (callback) {
	const options = {
		method: 'POST',
		//url: 'http://im.codefire.cn/api/group/create',
		url: 'http://creatlink.wumaobang.com/api/group/create',
		headers: {
			token: '7543dcbd40e31922a8deeefe4b4dac2c',
			'content-type': 'multipart/form-data; boundary=---011000010111000001101001'
		},
		formData: {nickname: '物贸帮帮', bio: 'WMBB', leader: '', avatar: ''}
	};
	request(options, callback);	
};

var SendtoWeChat = function(wxtoken,keyID) {
	var resObj;
	console.log('SendtoWeChat');

	var params = {};
	params = {
		"touser": wxtoken,
		"template_id": "rhtwX-oMJtRiK_xjBEQfyzJ1Ua6H4e_HAk8pSDurzR4",
		"url": "http://www.wumaobang.com/weixin/?page=recruitJ&keyID=" + keyID,
		"topcolor": "#FF0000",
		"data": {
			"keyword1": {
				"value": "[招聘][新简历]",
				"color": "#173177"
			},
			"keyword2": {
				"value": "",
				"color": "#173177"
			},
			"keyword3": {
				"value": "",
				"color": "#173177"
			}
		}
	};	
	weixin.SendtoWeChat(params,function(err, resp, body) {
		if(!err && body) {
			resObj = JSON.parse(body);
			console.log(resObj);
		}
	})
}

var SendtoQYWeChat = function(wshowname,keyID) {
	var msg;
	msg='[招聘][新消息],'+',点击查看http://www.wumaobang.com/weixin/?page=recruitJ&keyID='+keyID;
	if (wshowname!='') {
		weixin.SendWeixinByOne(wshowname,msg);
	}
}


module.exports = function (router) {
	//列表
	router.get('/', function(req, res) {
		var user;
		if (req.query.userName!='') {
			wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
				user = UserInfo.user;
				if (result) {
					recruitmentModel.getrecruitmentCount(req.query.hiring, req.query.hiringName, req.query.salary, function(err, resultCount) {
						console.log('resultCount='+JSON.stringify(resultCount));
						if (!err) {
							recruitmentModel.getrecruitments(user, req.query.hiring, req.query.hiringName, req.query.salary, req.query.rowCount, req.query.pageIndex, function(err, result) {
								res.end('{"err":false,"errMsg":"","totalRows":'+resultCount[0].totalRows 
								+',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
							});
						}
					});
				} else {
					res.end('{"err":true,"errMsg":"登录失效。"}');
				}
			});
		} else {
			recruitmentModel.getrecruitmentCount(req.query.hiring, req.query.hiringName, req.query.salary, function(err, resultCount) {
				if (!err) {
					recruitmentModel.getrecruitmentsNulluser(req.query.hiring, req.query.hiringName, req.query.salary, req.query.rowCount, req.query.pageIndex, function(err, result) {
						res.end('{"err":false,"errMsg":"","totalRows":' +resultCount[0].totalRows
							 +',"rowCount":' + result.length + ',"rows":' + JSON.stringify(result) + '}');
					});
				}
			});
		}
	});

	//详情
	router.get('/Detail/:recruitment/', function(req, res) {
		var user;
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
			console.log('UserInfo='+JSON.stringify(UserInfo));
			user=UserInfo.user;
			console.log('user='+user);
			recruitmentModel.getrecruitment(req.params.recruitment, user, function(err, result) {
				if (result.length) {
					res.end('{"err":false,"errMsg":"","recruitment":' + JSON.stringify(result[0]) + '}');
				}
				else {
					res.end('{"err":true,"errMsg":"招聘信息不存在。"}');
				}
			});
		});
	});

	//分享
	router.get('/Share/:KeyFields/', function(req, res) {
		recruitmentModel.getrecruitmentByKeyFields(req.params.KeyFields, function(err, result) {
			if (result.length) {
				res.end('{"err":false,"errMsg":"","recruitment":' + JSON.stringify(result[0]) + '}');
			}
			else {
				res.end('{"err":true,"errMsg":"招聘信息不存在。"}');
			}
		});
	});

	//详情
	router.get('/Chat/:recruitmentchat/', function(req, res) {
		var user;
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
			user=UserInfo.user;
			console.log('user='+user);
			recruitmentModel.getrecruitmentchat(req.params.recruitmentchat, user, function(err, result) {
				if (result.length) {
					res.end('{"err":false,"errMsg":"","recruitmentchat":' + JSON.stringify(result[0]) + '}');
				}
				else {
					res.end('{"err":true,"errMsg":"招聘信息不存在。"}');
				}
			});			
		});
	});

	//详情
	router.get('/DetailChat/:recruitment/', function(req, res) {
		var user;
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
			console.log('UserInfo='+JSON.stringify(UserInfo));
			user=UserInfo.user;
			console.log('user='+user);
			recruitmentModel.getrecruitmentchatByuser(req.params.recruitment, user, function(err, result) {
				if (result.length) {
					res.end('{"err":false,"errMsg":"","recruitment":' + JSON.stringify(result[0]) + '}');
				}
				else {
					res.end('{"err":true,"errMsg":"招聘信息不存在。"}');
				}
			});			
		});
	});

	//公司详情
	router.get('/comp/:comp/', function(req, res) {
		recruitmentModel.getComp(req.params.comp, function(err, result) {
			if (result.length) {
				res.end('{"err":false,"errMsg":"","comp":' + JSON.stringify(result[0]) + '}');
			}
			else {
				res.end('{"err":true,"errMsg":"公司信息不存在。"}');
			}
		});
	});

	//新建
	router.post('/', function (req, res) {
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result) {
			if (result) {
				recruitmentModel.newrecruitment(req.body.user, req.body.hiring, req.body.salary, req.body.num, req.body.duti,
					req.body.experience, req.body.expdatetime, req.body.requirementsinfo, function(err, result) {
					if(result.affectedRows) {
						res.end('{"err":false,"errMsg":"","jobwant":' + result.insertId + '}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/item/:recruitment', function(req, res) {
		var user;
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result,UserInfo) {
			user = UserInfo.user;
			if (result) {
				recruitmentModel.getrecruitmentchats(req.params.recruitment, user, function(err, recresult) {
					console.log('err='+err);
					console.log('recresult='+JSON.stringify(recresult));
					res.end('{"err":false,"errMsg":"","rows":' + JSON.stringify(recresult) + '}');
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.put('/SendByrec/', function (req, res) {
		var user,groupid,platuser,grouppartname,hostwxtoken,hostwshowname;
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result,UserInfo) {
			user = UserInfo.user;
			if (result) {
				recruitmentModel.getrecruitmentchatByuser(req.body.recruitment, req.body.recruitmentchat, user, function(err,existsresult){
					console.log('existsresult='+JSON.stringify(existsresult));
					if (existsresult[0].recruitmentchat==0) {
						grouppartname=existsresult[0].hostcompAlia;
						platuser=existsresult[0].platuser;
						hostwxtoken=existsresult[0].hostwxtoken;
						hostwshowname=existsresult[0].hostwshowname;
						SendCreat(function (error, response, body){
							console.log('body='+body);
							groupid=JSON.parse(body).data.group_id;
							
							if (response.statusCode==200) {
								recruitmentModel.newrecruitmentchat(req.body.recruitment, user, groupid, grouppartname,req.body.IsSend, function(err,newspresult){
									console.log('newspresult='+JSON.stringify(newspresult));
									if (newspresult.affectedRows>0) {
										if (platuser>0) {
											chatModel.newgroupuser(groupid,platuser,2); 
										}
										chatModel.newgroupuser(groupid,existsresult[0].hostuser,1);
										chatModel.newgroupuser(groupid,user,3);  //招聘的名称规则不同，特殊编号
										res.end('{"err":false,"errMsg":"","recruitmentchat":' + newspresult.insertId + '}');
										SendtoWeChat(hostwxtoken,newspresult.insertId);
										SendtoQYWeChat(hostwshowname,newspresult.insertId);
									} else {
										res.end('{"err":true,"errMsg":""}');
									}
								});
							} 
							else {
								res.end('{"err":true,"errMsg":""}');
							}
						});
					} else  {
						hostwxtoken=existsresult[0].hostwxtoken;
						hostwshowname=existsresult[0].hostwshowname;
						recruitmentModel.chgupdateIsSend(req.body.recruitmentchat, req.body.IsSend, function(err, Sendresult){
							if (Sendresult.affectedRows) {
								if (req.body.IsSend==1) {
									SendtoWeChat(hostwxtoken,req.body.recruitmentchat);
									SendtoQYWeChat(hostwshowname,req.body.recruitmentchat);
								}
								res.end('{"err":false,"errMsg":"","recruitmentchat":' + req.body.recruitmentchat + '}');
							}
							else {
							  res.end('{"err":true,"errMsg":"修改失败"}');
							}
						});
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

};