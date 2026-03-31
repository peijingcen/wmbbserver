'use strict';

var request = require('request');
var fs = require('fs');
var path = require('path');
var wmbbuserModel = require('../../../models/wmbbusers.js');
var enquModel = require('../../../models/selfenqu.js');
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

var SendtoWeChat = function(wxtoken,Id, enquTime,servName,depaPortName,destPortName) {
	var resObj;
	console.log('SendtoWeChat');
	var params = {};
	params = {
		"touser": wxtoken,
		"template_id": "TAHIwSQL72OCBMrI-APlyIpFW4aMB-feN5OF-cMnD-Y",
		"url": "http://www.wumaobang.com/weixin/?page=SENS&keyID=" + Id,
		"topcolor": "#FF0000",
		"data": {
			"keyword1": {
				"value": "平台发布一个[自助询价]",
				"color": "#173177"
			},
			"keyword2": {
				"value": moment(enquTime).format('YYYY-MM-DD HH:mm'),
				"color": "#173177"
			},
			"keyword3": {
				"value": servName+'-'+depaPortName+'-'+destPortName,
				"color": "#173177"
			},
			"keyword4": {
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
};

module.exports = function (router) {
	router.post('/', function (req, res) {
		var compName,compAlia,batch,groupid,groupname;
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function (result) {
			if (result) {
				//console.log('result='+ JSON.stringify(result));
				// wmbbuserModel.getUser(req.body.user, 0, function (err, userresult) {
				// 	//console.log('userresult='+ JSON.stringify(userresult));
				// 	if (!err) {
				// 		compAlia = userresult[0].compAlia;
				// 		compName = userresult[0].compName;
				// 		
				// 	}else {
				// 		res.end('{"err":true,"errMsg":"用户信息有误"}');
				// 	}
				// });
				enquModel.newEnqu(req.body.userName, req.body.serv, req.body.depaPort, req.body.destPort, 
				req.body.enquMemo, function (err, selfenqu){
					if (!err) {
						enquModel.getselfreplbyselfenqu(req.body.user, req.body.serv, req.body.depaPort, req.body.destPort, selfenqu.insertId, function (err, selfreplbyselfenqu){
							console.log('selfreplbyselfenqu='+JSON.stringify(selfreplbyselfenqu));
							batch=selfreplbyselfenqu[0][0].result;
							enquModel.getuserbybatch(selfenqu.insertId,batch,function(err, userbybatch){
								userbybatch.forEach(function(u){
									SendCreat(function (error, response, body) {
										//console.log('body='+body);
										groupid=JSON.parse(body).data.group_id;
										if (response.statusCode==200) {
											groupname='[自助询价]'+u.servName+'-'+u.depaPortName+'-'+u.destPortName;
											chatModel.newgroupuser(groupid,req.body.user,1);
											chatModel.newgroupuser(groupid,u.user,1);
											enquModel.chgselfreplchat(u.selfrepl,groupid,groupname);
											SendtoWeChat(u.wxtoken,u.selfrepl,u.enquTime,u.servName,u.depaPortName,u.destPortName);
										}
									});
								});
							});
						});
						res.end('{"err":false,"errMsg":"","selfenqu":' + selfenqu.insertId + '}');     
					}  else {
						res.end('{"err":true,"errMsg":"发布失败。"}');
					}            	
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.put('/stat/:selfenqu/', function (req, res) {
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function (result) {
			if (result) {
				enquModel.editState(req.params.selfenqu, req.body.enquStat, function (err, result) {
					//console.log('err='+err);
					if (!err) {
						res.end('{"err":false,"errMsg":"","selfenqu":' + req.params.selfenqu + '}');
					} else {
						res.end('{"err":true,"errMsg":"操作询盘失败。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.put('/batch/:selfenqu/', function (req, res) {
		var batch,groupid,groupname;
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function (result) {
			if (result) {
				enquModel.getSelfEnqu(req.params.selfenqu, function(err, Enquresult) {
					enquModel.getselfreplbyselfenqu(Enquresult[0].enquer, Enquresult[0].serv, Enquresult[0].depaPort, Enquresult[0].destPort, Enquresult[0].selfenqu, function (err, selfreplbyselfenqu){
						console.log('selfreplbyselfenqu='+JSON.stringify(selfreplbyselfenqu));
						if (selfreplbyselfenqu[0][0].result>0) {
							batch=selfreplbyselfenqu[0][0].result;
							enquModel.getuserbybatch(req.params.selfenqu,batch,function(err, userbybatch){
								userbybatch.forEach(function(u){
									SendCreat(function (error, response, body) {
										//console.log('body='+body);
										groupid=JSON.parse(body).data.group_id;
										if (response.statusCode==200) {
											groupname='[自助询价]'+u.servName+'-'+u.depaPortName+'-'+u.destPortName;
											chatModel.newgroupuser(groupid,req.body.user,1);
											chatModel.newgroupuser(groupid,u.user,1);
											enquModel.chgselfreplchat(u.selfrepl,groupid,groupname);
											SendtoWeChat(u.wxtoken,u.selfrepl,u.enquTime,u.servName,u.depaPortName,u.destPortName);
										}
									});
								});
							});	
							res.end('{"err":false,"errMsg":"操作成功。"}');
						} else {
							res.end('{"err":true,"errMsg":"操作失败。"}');
						}
					});
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/', function (req, res) {
		var user;
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result, userInfo) {
			//console.log(JSON.stringify(result));
			if (result) {
			user = userInfo.user;
			enquModel.getSelfEnqusCount(req.query.serv, req.query.enquer, req.query.depaPort,
				req.query.destPort, req.query.enquTimeFrom, req.query.enquTimeTo, req.query.enquStat, req.query.enquMemo,
				function (err, resultCount) {
					console.log('w='+JSON.stringify(resultCount));
					enquModel.getSelfEnqus(req.query.rowCount, req.query.pageIndex, req.query.userName, user, req.query.serv, req.query.enquer, req.query.depaPort,
						req.query.destPort, req.query.enquTimeFrom, req.query.enquTimeTo, req.query.enquStat, req.query.enquMemo,
						function (err, resultList) {
							//console.log('w='+JSON.stringify(resultList));
							res.end('{"err":false,"errMsg":"","rowCount":' + resultList.length + ',"rows":' +JSON.stringify(resultList) + '}');
						});            
			  });
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});

	router.get('/:selfenqu/', function (req, res) {
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function (result,userInfo) {
			if (result) {
				enquModel.getSelfEnqu(req.params.selfenqu, function (err, result) {
					console.log('result='+JSON.stringify(result));
					if (result.length) {
						res.end('{"err":false,"errMsg":"","selfenqu":' + JSON.stringify(result[0]) + '}');
					} else {
						res.end('{"err":true,"errMsg":"该询盘不存在。"}');
					}
				});
			} else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});
	
	router.put('/Stop/:selfenqu', function(req, res) {
		var Id;
		Id = req.params.selfenqu;
		wmbbuserModel.checkToken(req.body.userName, req.body.token, req.body.wxtoken, function(result,userInfo) {
			if (result) {
				enquModel.chgStat(Id, 20, function(Stateresult) {
					res.end('{"err":false,"errMsg":"","selfenqu":' + req.params.selfenqu +'}');
				});
			}
		});
	});
	
	//详情
	router.get('/Chat/:selfrepl/', function(req, res) {
		var user;
		wmbbuserModel.checkToken(req.query.userName, req.query.token, req.query.wxtoken, function(result, UserInfo) {
			user = UserInfo.user;
			if (result) {
				enquModel.getselfreplchat(req.params.selfrepl, user, function(err, result) {
					if (result.length) {
						res.end('{"err":false,"errMsg":"","selfrepl":' + JSON.stringify(result[0]) + '}');
					}
					else {
						res.end('{"err":true,"errMsg":"优势不存在。"}');
					}
				});
			}
			else {
				res.end('{"err":true,"errMsg":"登录失效。"}');
			}
		});
	});
	
};